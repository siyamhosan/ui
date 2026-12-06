import { EntityIdentity } from "@/registry/bases/radix/components/entity-identity";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function EntityIdentityDemo() {
  return (
    <div className="grid w-full max-w-md gap-5">
      <EntityIdentity
        name="Ana Costa"
        secondary="ana@example.com"
        copyId="usr_2f9a81"
        trailing={
          <Button variant="outline" size="sm">
            Message
          </Button>
        }
      />
      <EntityIdentity
        name="Acme Studio"
        secondary="Lisbon, 12 members"
        shape="square"
        size="lg"
        href="#"
      />
      <EntityIdentity
        name="Chen Wei"
        secondary="Product designer"
        status={<StatusBadge tone="success" label="Admin" />}
        size="lg"
        layout="stacked"
      />
    </div>
  );
}
