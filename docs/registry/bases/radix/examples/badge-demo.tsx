import { CheckIcon } from "lucide-react";

import { Badge } from "@/registry/bases/radix/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="success">Live</Badge>
        <Badge variant="warning">Pending</Badge>
        <Badge variant="info">Draft</Badge>
        <Badge variant="danger">Cancelled</Badge>
        <Badge variant="neutral">Archived</Badge>
        <Badge variant="success">
          <CheckIcon />
          Verified
        </Badge>
      </div>
    </div>
  );
}
