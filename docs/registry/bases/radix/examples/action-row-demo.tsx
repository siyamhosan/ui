import { MoreHorizontalIcon } from "lucide-react";

import {
  ActionRow,
  ActionRowLine,
  ActionRowList,
  ActionRowSkeleton,
} from "@/registry/bases/radix/components/action-row";
import { Badge } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";

function Initials({ children }: { children: string }) {
  return (
    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export default function ActionRowDemo() {
  return (
    <ActionRowList className="w-full max-w-xl">
      <ActionRow
        leading={<Initials>AR</Initials>}
        title="Amina Rahman"
        badges={<Badge variant="info">You</Badge>}
        trailing={
          <Button variant="outline" size="sm">
            Owner
          </Button>
        }
      >
        <ActionRowLine>amina@example.com</ActionRowLine>
        <ActionRowLine>Joined 12 Mar 2026</ActionRowLine>
      </ActionRow>
      <ActionRow
        leading={<Initials>TB</Initials>}
        title="Tomas Berg"
        badges={<Badge variant="success">Active</Badge>}
        trailing={
          <>
            <Button variant="outline" size="sm">
              Editor
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="More actions">
              <MoreHorizontalIcon />
            </Button>
          </>
        }
      >
        <ActionRowLine>tomas@example.com</ActionRowLine>
      </ActionRow>
      <ActionRow
        leading={<Initials>LP</Initials>}
        title="Lena Park"
        badges={<Badge variant="warning">Invited</Badge>}
        pending
        trailing={
          <Button variant="outline" size="sm" disabled>
            Revoking
          </Button>
        }
      >
        <ActionRowLine>lena@example.com</ActionRowLine>
      </ActionRow>
      <ActionRowSkeleton />
    </ActionRowList>
  );
}
