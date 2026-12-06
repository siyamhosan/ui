import { BreadcrumbTrail } from "@/registry/bases/radix/components/breadcrumb-trail";

export default function BreadcrumbTrailDemo() {
  return (
    <div className="grid w-full max-w-xl gap-6">
      <BreadcrumbTrail
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Projects", href: "#" },
          { label: "Acme" },
        ]}
      />
      <BreadcrumbTrail
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Projects", href: "#" },
          { label: "Acme", href: "#" },
          { label: "Settings", href: "#" },
          { label: "Members", href: "#" },
          { label: "Billing" },
        ]}
      />
      <BreadcrumbTrail
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Projects", href: "#" },
          { label: "", loading: true },
        ]}
      />
    </div>
  );
}
