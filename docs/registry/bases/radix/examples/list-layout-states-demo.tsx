"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import {
  ListLayout,
  type ListLayoutState,
} from "@/registry/bases/radix/components/list-layout";
import { SelectField } from "@/registry/bases/radix/components/select-field";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";

const OPTIONS = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error with retry" },
  { value: "empty", label: "Empty" },
  { value: "no-results", label: "No results" },
  { value: "forbidden", label: "Forbidden" },
  { value: "feature-off", label: "Feature off" },
  { value: "not-found", label: "Not found" },
];

export default function ListLayoutStatesDemo() {
  const [state, setState] = useState<ListLayoutState>("loading");

  return (
    <div className="grid w-full gap-3">
      <div className="max-w-xs">
        <SelectField
          label="State"
          value={state}
          onChange={(v) => setState(v as ListLayoutState)}
          options={OPTIONS}
        />
      </div>
      <div className="h-[400px] w-full overflow-auto rounded-lg border border-edge bg-background">
        <ListLayout
          label="projects"
          state={state}
          count={0}
          error="The server did not answer."
          onRetry={() => setState("loading")}
          onClearFilters={() => setState("empty")}
          activeFilterCount={2}
          access={{ allowed: false, requirement: "Project access" }}
          featureOff={{
            title: "Projects are off",
            description: "An admin can turn them on.",
          }}
          notFound={{ title: "Workspace not found" }}
          states={{
            empty: {
              title: "No projects yet",
              description: "Create the first one to get started.",
              actions: (
                <Button>
                  <PlusIcon /> New project
                </Button>
              ),
            },
          }}
        >
          <ListLayout.Header
            title="Projects"
            back={{ href: "#", label: "Workspace" }}
          />
          <ListLayout.Toolbar>
            <Input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects"
              className="w-48"
            />
          </ListLayout.Toolbar>
          <ListLayout.Results>
            <p>Rows</p>
          </ListLayout.Results>
        </ListLayout>
      </div>
    </div>
  );
}
