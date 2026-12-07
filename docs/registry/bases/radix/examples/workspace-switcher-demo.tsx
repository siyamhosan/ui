"use client";

import { useState } from "react";

import { WorkspaceSwitcher } from "@/registry/bases/radix/components/workspace-switcher";
import { pushRecent } from "@/registry/bases/radix/components/workspace-switcher-logic";

const ORGS = [
  { id: "harbor", label: "Harbor Studio", description: "2 projects" },
  { id: "campus", label: "Campus Lab", description: "1 project" },
  { id: "night", label: "Night Market Co", description: "No projects yet" },
  { id: "river", label: "Riverside Group", description: "1 project" },
  { id: "summit", label: "Summit Works", description: "1 project" },
  { id: "valley", label: "Valley Co", description: "1 project" },
];

const PROJECTS: Record<string, { id: string; label: string }[]> = {
  harbor: [
    { id: "spring", label: "Website Redesign" },
    { id: "autumn", label: "Mobile App" },
  ],
  campus: [{ id: "finals", label: "Research Portal" }],
  night: [],
  river: [{ id: "regatta", label: "Booking Tool" }],
  summit: [{ id: "trail", label: "Trail Maps" }],
  valley: [{ id: "rapid", label: "Rapid Prototypes" }],
};

export default function WorkspaceSwitcherDemo() {
  const [org, setOrg] = useState("harbor");
  const [project, setProject] = useState("spring");
  const [recents, setRecents] = useState<string[]>(["campus", "harbor"]);
  const projects = PROJECTS[org] ?? [];

  return (
    <WorkspaceSwitcher
      className="w-full max-w-xl"
      primary={{
        label: "Organisation",
        items: ORGS,
        value: org,
        recentIds: recents,
        onChange: (id) => {
          setOrg(id);
          setProject(PROJECTS[id]?.[0]?.id ?? "");
          setRecents((r) => pushRecent(r, id));
        },
      }}
      secondary={{
        label: "Project",
        items: projects,
        value: project,
        onChange: setProject,
        disabledReason: projects.length
          ? undefined
          : "This organisation has no projects.",
      }}
    />
  );
}
