import { PlayerIdCard } from "@/registry/bases/radix/components/player-id-card";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function PlayerIdCardDemo() {
  return (
    <div className="h-80 w-full max-w-md">
      <PlayerIdCard
        name="Maya Okafor"
        secondary="Maya O."
        kicker="Player, Orbit Gaming"
        idNumber="MO-48213"
        badge={<Badge variant="secondary">Captain</Badge>}
        stamp={{ name: "Orbit Gaming" }}
        fields={[
          { label: "Role", value: "Support" },
          { label: "Joined", value: "2 Apr 2026" },
        ]}
        actions={
          <Button size="sm" variant="outline">
            View profile
          </Button>
        }
        back={
          <dl className="grid gap-2">
            <div>
              <dt className="text-xs text-muted-foreground">Region</dt>
              <dd>Europe West</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Matches played</dt>
              <dd>24</dd>
            </div>
          </dl>
        }
      />
    </div>
  );
}
