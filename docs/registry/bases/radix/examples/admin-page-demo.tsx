import { PlusIcon } from "lucide-react";

import {
  AdminPage,
  AdminPageHeader,
  AdminPageSection,
  AdminPageToolbar,
  AdminRequestBanner,
  AdminSettingsGroup,
} from "@/registry/bases/radix/components/admin-page";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";

export default function AdminPageDemo() {
  return (
    <div className="max-h-[440px] w-full max-w-2xl overflow-y-auto">
      <AdminPage>
        <AdminPageHeader
          title="Events"
          description="Everything your workspace is running this season."
          actions={
            <Button size="sm">
              <PlusIcon />
              New event
            </Button>
          }
        />
        <AdminRequestBanner error="Could not refresh the event list." />
        <AdminPageToolbar>
          <Input className="max-w-56" placeholder="Search events" />
        </AdminPageToolbar>
        <AdminPageSection
          title="Registration"
          description="Control who can sign up."
          actions={
            <Button variant="outline" size="sm">
              Edit
            </Button>
          }
        >
          <AdminSettingsGroup
            title="Deadline"
            description="Teams cannot register after this date."
          >
            <Input defaultValue="30 Jun 2026" aria-label="Deadline" />
          </AdminSettingsGroup>
        </AdminPageSection>
      </AdminPage>
    </div>
  );
}
