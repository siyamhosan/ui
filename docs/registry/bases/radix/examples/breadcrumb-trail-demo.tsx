import { BreadcrumbTrail } from "@/registry/bases/radix/components/breadcrumb-trail";

export default function BreadcrumbTrailDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <BreadcrumbTrail
        crumbs={[
          { label: "Workspace", href: "#" },
          { label: "Events", href: "#" },
          { label: "Spring Cup" },
        ]}
      />
      <BreadcrumbTrail
        crumbs={[
          { label: "Workspace", href: "#" },
          { label: "Events", href: "#" },
          { label: "2026", href: "#" },
          { label: "Spring Cup", href: "#" },
          { label: "Teams", href: "#" },
          { label: "North Harbor" },
        ]}
      />
      <BreadcrumbTrail
        crumbs={[
          { label: "Workspace", href: "#" },
          { label: "Events", href: "#" },
          { label: "", loading: true },
        ]}
      />
    </div>
  );
}
