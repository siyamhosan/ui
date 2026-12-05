"use client";

import {
  CopyIcon,
  ExternalLinkIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";

export default function ActionMenuDemo() {
  const [compact, setCompact] = useState(false);
  const [sort, setSort] = useState("date");

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-lg border px-4 py-3">
      <div className="grid gap-0.5">
        <p className="text-sm font-medium">Spring Cup</p>
        <p className="text-xs text-muted-foreground">12 teams, Saturday</p>
      </div>
      <ActionMenu
        label="Actions for Spring Cup"
        groups={[
          [
            {
              id: "open",
              label: "Open event",
              href: "#",
              icon: EyeIcon,
            },
            {
              id: "docs",
              label: "Event guide",
              href: "https://example.com/guide",
              icon: ExternalLinkIcon,
            },
            {
              id: "share",
              label: "Share",
              icon: CopyIcon,
              children: [
                { id: "copy", label: "Copy link", onSelect: () => {} },
                {
                  id: "mail",
                  label: "Email invite",
                  href: "mailto:team@example.com",
                },
                {
                  id: "public",
                  label: "Public link",
                  disabledReason: "Needs the Pro plan",
                },
              ],
            },
            {
              id: "edit",
              label: "Edit",
              icon: PencilIcon,
              shortcut: "⌘E",
              onSelect: () => {},
            },
          ],
          {
            label: "View",
            items: [
              {
                id: "compact",
                label: "Compact rows",
                choice: "checkbox",
                checked: compact,
                onSelect: () => setCompact((value) => !value),
              },
              {
                id: "sort-date",
                label: "Sort by date",
                choice: "radio",
                checked: sort === "date",
                onSelect: () => setSort("date"),
              },
              {
                id: "sort-name",
                label: "Sort by name",
                choice: "radio",
                checked: sort === "name",
                onSelect: () => setSort("name"),
              },
            ],
          },
          [
            {
              id: "delete",
              label: "Delete event",
              icon: Trash2Icon,
              destructive: true,
              onSelect: () => {},
            },
          ],
        ]}
      />
    </div>
  );
}
