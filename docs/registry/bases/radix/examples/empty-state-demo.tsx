"use client";

import { InboxIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import {
  EmptyState,
  NoResultsState,
} from "@/registry/bases/radix/components/empty-state";
import { Button } from "@/registry/bases/radix/ui/button";

export default function EmptyStateDemo() {
  const [filters, setFilters] = useState(2);

  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <EmptyState
        icon={InboxIcon}
        title="No projects yet"
        description="Projects you create show up here."
        actions={
          <Button size="sm">
            <PlusIcon aria-hidden />
            New project
          </Button>
        }
      />
      {filters > 0 ? (
        <NoResultsState activeCount={filters} onClear={() => setFilters(0)} />
      ) : (
        <EmptyState
          title="Filters cleared"
          description="All results are showing again."
          actions={
            <Button size="sm" onClick={() => setFilters(2)}>
              Apply filters again
            </Button>
          }
        />
      )}
    </div>
  );
}
