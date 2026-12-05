"use client";

import { InboxIcon } from "lucide-react";
import { useState } from "react";

import {
  EmptyState,
  NoResultsState,
  PrimaryButton,
} from "@/registry/bases/radix/components/empty-state";

export default function EmptyStateDemo() {
  const [filters, setFilters] = useState(2);

  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <EmptyState
        icon={InboxIcon}
        title="No projects yet"
        description="Projects you create show up here."
        actions={<PrimaryButton size="sm">New project</PrimaryButton>}
      />
      {filters > 0 ? (
        <NoResultsState activeCount={filters} onClear={() => setFilters(0)} />
      ) : (
        <EmptyState
          title="Filters cleared"
          description="All results are showing again."
          actions={
            <PrimaryButton size="sm" icon={null} onClick={() => setFilters(2)}>
              Apply filters again
            </PrimaryButton>
          }
        />
      )}
    </div>
  );
}
