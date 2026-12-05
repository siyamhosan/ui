import { CalendarXIcon } from "lucide-react";

import { Button } from "@/registry/bases/radix/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/bases/radix/ui/empty";

export default function EmptyDemo() {
  return (
    <Empty className="w-full max-w-md border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarXIcon />
        </EmptyMedia>
        <EmptyTitle>No events yet</EmptyTitle>
        <EmptyDescription>
          Create your first event to start taking registrations.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>New event</Button>
      </EmptyContent>
    </Empty>
  );
}
