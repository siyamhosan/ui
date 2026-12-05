"use client";

import { LayoutGridIcon, ListIcon } from "lucide-react";
import { useState } from "react";

import { ViewToggle } from "@/registry/bases/radix/components/view-toggle";
import { cn } from "@/registry/bases/radix/lib/utils";

const OPTIONS = [
  { value: "grid", label: "Grid view", icon: LayoutGridIcon },
  { value: "list", label: "List view", icon: ListIcon },
] as const;

const FILES = ["Banner.png", "Logo.svg", "Poster.jpg", "Rules.pdf"];

export default function ViewToggleDemo() {
  const [view, setView] = useState<"grid" | "list">("grid");

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">Files</span>
        <ViewToggle
          label="Layout"
          value={view}
          onChange={setView}
          options={OPTIONS}
        />
      </div>
      <ul
        className={cn(
          "grid gap-2",
          view === "grid" ? "grid-cols-2" : "grid-cols-1",
        )}
      >
        {FILES.map((file) => (
          <li
            key={file}
            className={cn(
              "rounded-md border px-3 text-sm",
              view === "grid" ? "py-6 text-center" : "py-2",
            )}
          >
            {file}
          </li>
        ))}
      </ul>
    </div>
  );
}
