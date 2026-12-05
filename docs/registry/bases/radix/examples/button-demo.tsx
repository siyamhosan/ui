import { PlusIcon } from "lucide-react";

import { Button } from "@/registry/bases/radix/ui/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button>
          <PlusIcon />
          New event
        </Button>
        <Button variant="success">Approve</Button>
        <Button variant="warning">Hold</Button>
        <Button variant="info">Preview</Button>
        <Button variant="neutral">Publish</Button>
        <Button variant="danger">Delete</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="soft">Soft</Button>
        <Button variant="success-soft">Success</Button>
        <Button variant="warning-soft">Warning</Button>
        <Button variant="info-soft">Info</Button>
        <Button variant="danger-soft">Danger</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button softDisabled>Soft disabled</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="xs">
          Extra small
        </Button>
        <Button variant="outline" size="sm">
          Small
        </Button>
        <Button variant="outline">Default</Button>
        <Button variant="outline" size="lg">
          Large
        </Button>
        <Button variant="outline" size="icon" aria-label="Add">
          <PlusIcon />
        </Button>
      </div>
    </div>
  );
}
