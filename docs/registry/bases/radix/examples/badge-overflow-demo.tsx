import { BadgeOverflow } from "@/registry/bases/radix/components/badge-overflow";
import { Badge } from "@/registry/bases/radix/ui/badge";

const ROLES = ["Owner", "Billing", "Editor", "Viewer", "Auditor"];
const TAGS = [
  "Infrastructure",
  "Quarterly planning",
  "Customer interviews",
  "Design review",
  "Backlog",
  "Security",
];

const item = (label: string) => <Badge variant="secondary">{label}</Badge>;

export default function BadgeOverflowDemo() {
  return (
    <div className="grid w-full max-w-md gap-5 text-sm">
      <div className="grid gap-1.5">
        <span className="text-muted-foreground">Roles, first three</span>
        <BadgeOverflow
          items={ROLES}
          getKey={(r) => r}
          renderItem={item}
          moreLabel={(n) => `${n} more roles`}
        />
      </div>
      <div className="grid gap-1.5">
        <span className="text-muted-foreground">Tags, fitted to the width</span>
        <div className="w-64 resize-x overflow-auto rounded-md border border-edge p-2">
          <BadgeOverflow
            mode="measure"
            items={TAGS}
            getKey={(t) => t}
            renderItem={item}
            moreLabel={(n) => `${n} more tags`}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <span className="text-muted-foreground">No roles</span>
        <BadgeOverflow items={[]} getKey={(r: string) => r} renderItem={item} />
      </div>
    </div>
  );
}
