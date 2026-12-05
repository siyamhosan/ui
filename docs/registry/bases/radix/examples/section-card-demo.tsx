import { CreditCardIcon } from "lucide-react";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { Button } from "@/registry/bases/radix/ui/button";

export default function SectionCardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <SectionCard
        title="Billing contact"
        icon={CreditCardIcon}
        description="Receives invoices."
        actions={
          <Button size="xs" variant="ghost">
            Edit
          </Button>
        }
        bodyClassName="p-4 text-sm"
        footer={
          <span className="text-xs text-muted-foreground">Updated today</span>
        }
      >
        billing@example.com
      </SectionCard>
      <SectionCard
        tone="error"
        title="Delete workspace"
        description="This cannot be undone."
        bodyClassName="p-4 text-sm"
      >
        All data is removed after 30 days.
      </SectionCard>
    </div>
  );
}
