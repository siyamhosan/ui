"use client";

import { useState } from "react";

import {
  type SectionNavItem,
  SectionTabsNav,
} from "@/registry/bases/radix/components/section-tabs-nav";

const ITEMS: SectionNavItem[] = [
  { key: "overview", label: "Overview", href: "#overview" },
  { key: "sent", label: "Sent", href: "#sent", count: 128 },
  {
    key: "failed",
    label: "Failed",
    href: "#failed",
    count: 3,
    countTone: "error",
  },
  {
    key: "drafts",
    label: "Drafts",
    href: "#drafts",
    count: 2,
    countTone: "warning",
  },
  { key: "templates", label: "Templates", href: "#templates" },
  {
    key: "providers",
    label: "Providers",
    href: "#providers",
    disabled: true,
    disabledReason: "Needs the admin role.",
  },
  { key: "audit", label: "Audit log", href: "#audit" },
];

export default function SectionTabsNavDemo() {
  const [active, setActive] = useState("overview");

  return (
    <SectionTabsNav
      className="w-full max-w-xl"
      aria-label="Communications sections"
      items={ITEMS}
      activeKey={active}
      onNavigate={setActive}
    />
  );
}
