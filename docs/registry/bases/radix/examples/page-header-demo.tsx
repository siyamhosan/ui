"use client";

import { DownloadIcon, PlusIcon, TrashIcon, UploadIcon } from "lucide-react";
import { useState } from "react";

import {
  PageHeader,
  ReadOnlyBadge,
} from "@/registry/bases/radix/components/page-header";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

export default function PageHeaderDemo() {
  const [index, setIndex] = useState(2);
  return (
    <div className="grid w-full max-w-2xl gap-8">
      <PageHeader
        title="Projects"
        description="Everything your team is building, with owners and deadlines."
        primary={{ id: "new", label: "New project", icon: PlusIcon }}
        actions={[
          { id: "import", label: "Import", icon: UploadIcon },
          { id: "export", label: "Export", icon: DownloadIcon },
        ]}
      />
      <PageHeader
        title="INV-2041"
        back={{ href: "#", label: "Invoices" }}
        status={<StatusBadge tone="warning" label="Overdue" />}
        meta={["Created 3 Mar", "Owner: Sam Lee", false]}
        primary={{ id: "paid", label: "Mark as paid" }}
        actions={[
          { id: "dl", label: "Download PDF", icon: DownloadIcon },
          {
            id: "del",
            label: "Delete invoice",
            icon: TrashIcon,
            destructive: true,
          },
        ]}
        pager={{
          index,
          total: 12,
          label: "invoice",
          onPrev: () => setIndex((i) => i - 1),
          onNext: () => setIndex((i) => i + 1),
        }}
        as="h2"
      />
      <PageHeader
        title="Priya Nair"
        status={<ReadOnlyBadge />}
        meta={["Member since 2024"]}
        as="h2"
      />
    </div>
  );
}
