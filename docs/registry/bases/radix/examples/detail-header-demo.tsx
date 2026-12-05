import {
  ArchiveIcon,
  CalendarIcon,
  CopyIcon,
  GlobeIcon,
  UsersIcon,
} from "lucide-react";

import { DetailHeader } from "@/registry/bases/radix/components/detail-header";
import { EntityAvatar } from "@/registry/bases/radix/components/entity-avatar";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/registry/bases/radix/ui/tabs";

export default function DetailHeaderDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border p-4">
      <DetailHeader
        avatar={
          <EntityAvatar name="Website relaunch" shape="square" size="lg" />
        }
        back={{ label: "Projects", href: "#" }}
        title="Website relaunch"
        subtitle="Marketing team, due end of June"
        status={<StatusBadge tone="success" label="Active" />}
        meta={[
          { icon: <CalendarIcon />, label: "1 Mar to 30 Jun 2026" },
          { icon: <UsersIcon />, label: "8 members" },
          { icon: <GlobeIcon />, label: "Public" },
        ]}
        primaryAction={<Button>Share</Button>}
        actions={[
          {
            id: "duplicate",
            label: "Duplicate",
            icon: CopyIcon,
            onSelect: () => {},
          },
          {
            id: "archive",
            label: "Archive",
            icon: ArchiveIcon,
            onSelect: () => {},
            disabledReason: "Close the 4 open tasks first.",
          },
          {
            id: "delete",
            label: "Delete",
            destructive: true,
            onSelect: () => {},
          },
        ]}
        tabs={
          <Tabs defaultValue="overview">
            <TabsList variant="line">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="files">Files</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
    </div>
  );
}
