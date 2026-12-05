import { RecordPage } from "@/registry/bases/radix/components/record-page";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function RecordPageDemo() {
  return (
    <RecordPage
      className="w-full max-w-2xl"
      header={{
        title: "Orbit Gaming",
        subtitle: "Registered 2 Apr 2026",
        back: { label: "Teams", href: "#" },
        status: <StatusBadge tone="success" label="Approved" />,
        primaryAction: <Button size="sm">Edit team</Button>,
      }}
      rail={
        <SectionCard title="Properties" bodyClassName="p-4 text-sm">
          <p className="text-muted-foreground">Owner: Maya Okafor</p>
          <p className="text-muted-foreground">Players: 5</p>
        </SectionCard>
      }
    >
      <SectionCard title="Roster" bodyClassName="p-4 text-sm">
        <p className="text-muted-foreground">Five players are registered.</p>
      </SectionCard>
    </RecordPage>
  );
}
