"use client";

import { useState } from "react";

import type { SectionNavItem } from "@/registry/bases/radix/components/section-tabs-nav";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { SettingsLayout } from "@/registry/bases/radix/components/settings-layout";

const SECTIONS: SectionNavItem[] = [
  { key: "profile", label: "Profile", href: "#set-profile" },
  { key: "window", label: "Registration window", href: "#set-window" },
  {
    key: "hostnames",
    label: "Hostnames",
    href: "#set-hostnames",
    count: 1,
    countTone: "warning",
  },
  { key: "danger", label: "Danger zone", href: "#set-danger" },
];

export default function SettingsLayoutDemo() {
  const [active, setActive] = useState("profile");

  return (
    <div className="w-full max-w-3xl">
      <SettingsLayout
        navLabel="Event settings"
        sections={SECTIONS}
        activeKey={active}
        onNavigate={setActive}
      >
        <SectionCard
          id="set-profile"
          title="Profile"
          description="Name and visibility of the event."
        >
          <p className="p-4 text-sm text-muted-foreground">Fields go here.</p>
        </SectionCard>
        <SectionCard
          id="set-window"
          title="Registration window"
          description="When teams can register."
        >
          <p className="p-4 text-sm text-muted-foreground">Fields go here.</p>
        </SectionCard>
      </SettingsLayout>
    </div>
  );
}
